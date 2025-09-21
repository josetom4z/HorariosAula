import { Router } from 'express';
import { ProfessorController } from '../controllers/professorController';

const router = Router();
const professorController = new ProfessorController();

router.get('/hours', (req, res) => professorController.getProfessorHours(req, res));
router.get('/rooms/schedules', (req, res) => professorController.getRoomSchedules(req, res));
router.get('/rooms/available', (req, res) => professorController.getAvailableTimeSlots(req, res));

export default router;
