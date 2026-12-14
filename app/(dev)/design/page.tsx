import { notFound } from "next/navigation";
import Guide from "./guide";
export default function Design() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Guide />;
}
