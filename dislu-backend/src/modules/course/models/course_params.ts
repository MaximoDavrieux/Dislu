interface CourseParamas {
  id?: number;
  name: string;
  institution_id?: number;
  is_self_enrollment_allowed: boolean;
  matriculation_key?: string;
  created_at?: Date;
}

export default CourseParamas;
