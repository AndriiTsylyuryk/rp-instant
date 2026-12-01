/** Заглушка вкладки кабінету, поки розділ не реалізовано. */
export default function AdminPlaceholder({ title }: { title: string }) {
  return (
    <div>
      <h1>{title}</h1>
      <p>This section is coming soon.</p>
    </div>
  );
}
