
import { UserCourse } from "~/routes/home.institution.admin.courses.$courseId";
import { Card, CardTitle } from "./ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "./ui/avatar";
import { UserData } from "~/utils/types.server";
import { Badge } from "./ui/badge";
export default function UserCard({ user_data }: { user_data: UserCourse | UserData }) {

    return (
        <Card className="relative flex items-center text-center space-x-4 w-full mt-4">
            <Avatar className="relative max-w-sm">
                <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                <AvatarFallback>CN</AvatarFallback>
            </Avatar>
            <CardTitle> {user_data.name} {user_data.surname} </CardTitle>
            <CardTitle> {user_data.email} </CardTitle>
            {"role" in user_data && user_data.role && (
                <Badge variant={
                    user_data.role == "PROFESSOR"
                        ? "default"
                        : user_data.role === "STUDENT"
                            ? "secondary"
                            : "default"
                }> {user_data.role} </Badge>
            )}
        </Card>
    )
}
