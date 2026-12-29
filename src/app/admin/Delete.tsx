"use client";

export function Delete({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action} onSubmit={(e) => { if (!confirm("¿Eliminar este registro?")) e.preventDefault(); }}>
      <button className="font-bold text-red-600">Eliminar</button>
    </form>
  );
}
