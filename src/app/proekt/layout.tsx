export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-shell" data-studio="">
      {children}
    </div>
  );
}
