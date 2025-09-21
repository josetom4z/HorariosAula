import { pool } from '../config/database';

export interface ProfessorHours {
  professor_id: number;
  professor_name: string;
  title_name: string;
  department_name: string;
  total_hours: number;
  total_classes: number;
}

export interface RoomSchedule {
  room_id: number;
  room_name: string;
  building_name: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  class_name: string;
  professor_name: string;
  subject_name: string;
  status: 'occupied' | 'free';
}

export class ProfessorService {
  async getProfessorHours(): Promise<ProfessorHours[]> {
    const query = `
      SELECT 
        p.id as professor_id,
        p.name as professor_name,
        t.name as title_name,
        d.name as department_name,
        COALESCE(SUM(TIME_TO_SEC(TIMEDIFF(cs.end_time, cs.start_time))) / 3600, 0) as total_hours,
        COUNT(DISTINCT c.id) as total_classes
      FROM professors p
      LEFT JOIN titles t ON p.title_id = t.id
      LEFT JOIN departments d ON p.department_id = d.id
      LEFT JOIN classes c ON p.id = c.professor_id
      LEFT JOIN class_schedules cs ON c.id = cs.class_id
      GROUP BY p.id, p.name, t.name, d.name
      ORDER BY total_hours DESC, p.name ASC
    `;

    const [rows] = await pool.execute(query);
    return rows as ProfessorHours[];
  }

  async getRoomSchedules(): Promise<RoomSchedule[]> {
    const query = `
      SELECT 
        r.id as room_id,
        r.name as room_name,
        b.name as building_name,
        cs.day_of_week,
        cs.start_time,
        cs.end_time,
        CONCAT(s.name, ' - ', c.code) as class_name,
        p.name as professor_name,
        s.name as subject_name,
        'occupied' as status
      FROM rooms r
      INNER JOIN buildings b ON r.building_id = b.id
      LEFT JOIN class_schedules cs ON r.id = cs.room_id
      LEFT JOIN classes c ON cs.class_id = c.id
      LEFT JOIN subjects s ON c.subject_id = s.id
      LEFT JOIN professors p ON c.professor_id = p.id
      ORDER BY r.name, cs.day_of_week, cs.start_time
    `;

    const [rows] = await pool.execute(query);
    return rows as RoomSchedule[];
  }

  async getAvailableTimeSlots(): Promise<any[]> {
    const query = `
      WITH time_slots AS (
        SELECT 'monday' as day_of_week, '08:00:00' as start_time, '10:00:00' as end_time
        UNION ALL SELECT 'monday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'monday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'monday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'monday', '19:00:00', '21:00:00'
        UNION ALL SELECT 'tuesday', '08:00:00', '10:00:00'
        UNION ALL SELECT 'tuesday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'tuesday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'tuesday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'tuesday', '19:00:00', '21:00:00'
        UNION ALL SELECT 'wednesday', '08:00:00', '10:00:00'
        UNION ALL SELECT 'wednesday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'wednesday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'wednesday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'wednesday', '19:00:00', '21:00:00'
        UNION ALL SELECT 'thursday', '08:00:00', '10:00:00'
        UNION ALL SELECT 'thursday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'thursday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'thursday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'thursday', '19:00:00', '21:00:00'
        UNION ALL SELECT 'friday', '08:00:00', '10:00:00'
        UNION ALL SELECT 'friday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'friday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'friday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'friday', '19:00:00', '21:00:00'
        UNION ALL SELECT 'saturday', '08:00:00', '10:00:00'
        UNION ALL SELECT 'saturday', '10:00:00', '12:00:00'
        UNION ALL SELECT 'saturday', '14:00:00', '16:00:00'
        UNION ALL SELECT 'saturday', '16:00:00', '18:00:00'
        UNION ALL SELECT 'saturday', '19:00:00', '21:00:00'
      )
      SELECT 
        r.id as room_id,
        r.name as room_name,
        b.name as building_name,
        ts.day_of_week,
        ts.start_time,
        ts.end_time,
        CASE 
          WHEN cs.id IS NOT NULL THEN 'occupied'
          ELSE 'free'
        END as status,
        CASE 
          WHEN cs.id IS NOT NULL THEN CONCAT(s.name, ' - ', c.code)
          ELSE NULL
        END as class_name,
        CASE 
          WHEN cs.id IS NOT NULL THEN p.name
          ELSE NULL
        END as professor_name,
        CASE 
          WHEN cs.id IS NOT NULL THEN s.name
          ELSE NULL
        END as subject_name
      FROM rooms r
      INNER JOIN buildings b ON r.building_id = b.id
      CROSS JOIN time_slots ts
      LEFT JOIN class_schedules cs ON r.id = cs.room_id 
        AND ts.day_of_week = cs.day_of_week 
        AND ts.start_time = cs.start_time 
        AND ts.end_time = cs.end_time
      LEFT JOIN classes c ON cs.class_id = c.id
      LEFT JOIN subjects s ON c.subject_id = s.id
      LEFT JOIN professors p ON c.professor_id = p.id
      ORDER BY r.name, ts.day_of_week, ts.start_time
    `;

    const [rows] = await pool.execute(query);
    return rows as any[];
  }
}
