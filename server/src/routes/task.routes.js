import { Router } from 'express';
import { listTasks, createTask, deleteTask, completeTask } from '../controllers/task.controller.js';

const router = Router();
router.get('/', listTasks);
router.post('/', createTask);
router.delete('/:id', deleteTask);
router.post('/:id/complete', completeTask);

export default router;
