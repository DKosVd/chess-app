import { STR } from '@/ui/strings';




export interface TaskExit {
  
  label: string;
  
  onExit: () => void;
}


export const TASK_ACTIONS = {
  skip: STR.session.skip,
  reveal: STR.taskActions.reveal,
  finish: STR.taskActions.finish,
} as const;
