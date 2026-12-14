export interface ViewHealthCheckupEventStudentModel {
  signUpId: string;
  healthCheckupEventId: string;
  studentId: string;
  signupDate: string; // ISO date string from API
  status?: string | null;
}

export interface ViewHealthCheckupEventStudentDetailModel extends ViewHealthCheckupEventStudentModel {
  studentName?: string | null;
  resultSummary?: string | null;
  registeredByParent: string;
  checkedBy?: string | null;
  checkedByName?: string | null;
  note?: string | null;
  updatedAt: string;
}

export interface CreateHealthCheckupEventStudentModel {
  studentId: string;
  healthCheckupEventId: string;
  note?: string | null;
}

export interface CompleteHealthcheckupRequest {
  resultSummary: string;
}



export interface HealthCheckupEventStudentQuery {
  pageIndex: number;
  pageSize: number;
  sortByDateSignUp: boolean;
  participantStatus?: string | null;
  class?: string | null;
}