import { PageTransition } from "@/components/motion/transitions";

// A diferencia del layout, el template se vuelve a montar en cada navegación: es el lugar
// donde la página entrante y la saliente pueden animarse.
export default function Template({ children }: LayoutProps<"/">) {
  return <PageTransition>{children}</PageTransition>;
}
