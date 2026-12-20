export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="studio-shell" data-studio="">
      {children}
    </div>
  );
}
