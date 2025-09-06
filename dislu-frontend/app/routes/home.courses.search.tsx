import { LoaderFunctionArgs } from "@remix-run/node";
import { loader as parentLoader } from "~/routes/home"
import { useEffect, useState } from "react";
import { useFetcher } from "@remix-run/react";


import {
  BellIcon,
  CreditCardIcon,
  LogOutIcon,
  MoreVerticalIcon,
  UserCircleIcon,
} from "lucide-react"

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "~/components/ui/avatar"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "~/components/ui/dropdown-menu"
import {
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  useSidebar,
} from "~/components/ui/sidebar"

//TODO: Hay que implementar las funciones para que busque los cursos
//Investigar como se hace un buscador
export default function searchCourse() {
  const fetcher = useFetcher<{ courses: any[] }>();
  const [searchTerm, setSearchTerm] = useState("");
  const [count, setCount] = useState(0);
  //NOTE: Con esto busca a medida que escribis
  //useEffect(() => {
  //const timeout = setTimeout(() => {
  //fetcher.load(`/courses?q=${encodeURIComponent(searchTerm)}`);
  //NOTE:Aca iria la funcion que le pega al back.
  //A lo mejor se puede cachear en el front y se va actualizando periodicamente 
  //}, 300); // 300ms delay
  //return () => clearTimeout(timeout);
  //}, [searchTerm]);

  useEffect(() => {
    const el = document.createElement("div");
    el.textContent = "✅ Hydrated!";
    el.style.color = "green";
    document.body.appendChild(el);
  }, []);

  return (
    <div>
      Buscador de cursos
      <input
        type="text"
        placeholder="Search courses..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      {fetcher.data?.courses && (
        <ul>
          {fetcher.data.courses.map((c) => (
            <li key={c.id}>{c.name}</li>
          ))}
        </ul>
      )}


      <DropdownMenu>
        <DropdownMenuTrigger>Open Menu</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Item 1</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        className="p-2 bg-blue-500 text-white"
        onClick={() => setCount((c) => c + 1)}
      >
        Count is {count}
      </button>

    </div>
  )
}

export async function loader(args: LoaderFunctionArgs) {
  //TODO: Traer la info de los cursos de la institucion del alumno 
  //const { userId } = await parentLoader(args);

  const exampleCourses = [
    {
      id: "8d7d30a4-2341-4b9f-bc93-97208f47e9f2",
      name: "Introduction to Artificial Intelligence",
      institution_id: "f42e7b92-b97c-4a25-9279-71ce8ab52b34",
      is_self_enrollment_allowed: true,
      matriculation_key: "A1B2C3D4E5",
      created_at: "2025-08-11T14:23:05.000Z",
      modified_at: "2025-08-11T14:23:05.000Z"
    },
    {
      id: "b371ed5d-4c29-4b9b-9314-c2d4c63e07b1",
      name: "Database Design Fundamentals",
      institution_id: "f42e7b92-b97c-4a25-9279-71ce8ab52b34",
      is_self_enrollment_allowed: false,
      matriculation_key: null,
      created_at: "2025-07-15T09:14:20.000Z",
      modified_at: "2025-07-15T09:14:20.000Z"
    }
  ]
  return (exampleCourses);



}
