import { useMatches } from "@remix-run/react";

export function useUser() {
	const rootMatch = useMatches().find((match) => match.id === "root");
	return rootMatch?.data?.user || null;
}
