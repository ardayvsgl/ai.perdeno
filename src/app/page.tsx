import { redirect } from "next/navigation";

export default function Home() {
  // Kullanıcı ana sayfaya düştüğü an yönlendirilir
  redirect("/image-generation");
}
