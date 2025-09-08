export type UserData = {
	id: string,
	institution_id: string,
	name: string,
	surname: string,
	email: string,
	avatar: string,
}

export type InstitutionData = {
	id: string,
	name: string,
}

export type Course = {
	id: string,
	name: string,
	description: string,
	institution_name: string
}
