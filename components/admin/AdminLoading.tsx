import { Container } from "@/components/ui/Container";

/** Shown while an admin page checks the session and loads its data. */
export function AdminLoading() {
  return (
    <Container as="main" wide className="pt-[34px] pb-[70px]">
      <p role="status" className="animate-fade-in text-[26px]">
        جارٍ التحميل…
      </p>
    </Container>
  );
}
