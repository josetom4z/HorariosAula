import { Request, Response } from 'express';
import { ProfessorService } from '../services/professorService';

export class ProfessorController {
  private professorService: ProfessorService;

  constructor() {
    this.professorService = new ProfessorService();
  }

  async getProfessorHours(req: Request, res: Response): Promise<void> {
    try {
      const professorHours = await this.professorService.getProfessorHours();
      
      res.status(200).json({
        success: true,
        data: professorHours,
        message: 'Horas dos professores recuperadas com sucesso'
      });
    } catch (error) {
      console.error('Error getting professor hours:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }

  async getRoomSchedules(req: Request, res: Response): Promise<void> {
    try {
      const roomSchedules = await this.professorService.getRoomSchedules();
      
      res.status(200).json({
        success: true,
        data: roomSchedules,
        message: 'Horários das salas recuperados com sucesso'
      });
    } catch (error) {
      console.error('Error getting room schedules:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }

  async getAvailableTimeSlots(req: Request, res: Response): Promise<void> {
    try {
      const timeSlots = await this.professorService.getAvailableTimeSlots();
      
      const groupedByRoom = timeSlots.reduce((acc: any, slot: any) => {
        const roomKey = `${slot.room_name} - ${slot.building_name}`;
        if (!acc[roomKey]) {
          acc[roomKey] = {
            room_id: slot.room_id,
            room_name: slot.room_name,
            building_name: slot.building_name,
            schedules: []
          };
        }
        acc[roomKey].schedules.push({
          day_of_week: slot.day_of_week,
          start_time: slot.start_time,
          end_time: slot.end_time,
          status: slot.status,
          class_name: slot.class_name,
          professor_name: slot.professor_name,
          subject_name: slot.subject_name
        });
        return acc;
      }, {});

      const result = Object.values(groupedByRoom);
      
      res.status(200).json({
        success: true,
        data: result,
        message: 'Horários disponíveis das salas recuperados com sucesso'
      });
    } catch (error) {
      console.error('Error getting available time slots:', error);
      res.status(500).json({
        success: false,
        message: 'Erro interno do servidor',
        error: process.env.NODE_ENV === 'development' ? error : undefined
      });
    }
  }
}
