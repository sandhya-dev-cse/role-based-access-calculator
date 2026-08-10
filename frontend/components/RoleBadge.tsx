type RoleBadgeProps = {
  role: "Admin" | "Manager" | "Member";
};

export default function RoleBadge({ role }: RoleBadgeProps) {
  const colors = {
    Admin: "bg-red-600",
    Manager: "bg-blue-600",
    Member: "bg-green-600",
  };

  return (
    <span
      className={`px-4 py-2 rounded-full text-white text-sm font-semibold ${colors[role]}`}
    >
      {role}
    </span>
  );
}