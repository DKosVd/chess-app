import { STR } from '@/ui/strings';




export interface TaskExit {
  
  label: string;
  
  confirm: string;
  
  onConfirm: () => void;
}


export const TASK_ACTIONS = {
  skip: STR.session.skip,
  exitTitle: STR.taskActions.exitTitle,
  exitLeave: STR.taskActions.exitLeave,
  exitStay: STR.taskActions.exitStay,
} as const;
