export type FieldType = 'String' | 'Number' | 'Date';

export interface CustomField {
  id: string;
  name: string;
  type: FieldType;
  label: string;
}

export interface DiplomaBook {
  id: string;
  year: number;
  name: string;
  currentSerial: number;
}

export interface GraduationDecision {
  id: string;
  decisionNumber: string;
  issueDate: string;
  summary: string;
  bookId: string;
  lookupCount: number;
}

export interface DiplomaRecord {
  id: string;
  serialNumber: number;
  diplomaId: string;
  studentId: string;
  fullName: string;
  birthDate: string;
  decisionId: string;
  bookId: string;
  customFields: Record<string, any>;
}
