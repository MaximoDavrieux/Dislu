export type UserData = {
	id: string,
	institution_id: string,
	name: string,
	surname: string,
	email: string,
	profile_picture: string,
	signup_date?: string,
	institution_name: string,
	is_admin: boolean
}

export type InstitutionData = {
	id: string,
	name: string,
}
export type ActionResult = {
	message?: string;
	error?: string;
	result?: string;
};

export type Course = {
	id: string,
	name: string,
	description: string,
	institution_name: string,
	is_self_enrollment_allowed: boolean,
	image_link: string,
	student_count?: number,
	professor_count?: number,
}


export type UserCourses = {
	user_id: string,
	course_id: string,
	course_name: string,
	course_description: string,
	banned: boolean,
	role: string,
	registration_date: string
	image_link: string,
}

export type RoadmapMaterial = {
	name: string,
	link: string
}
