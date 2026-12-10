export default function RootRedirect() {
  return (
    <p>
      <a href={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/en/`}>Open Ring of Fire</a>
    </p>
  );
}
