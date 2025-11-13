import PageEditor from "@/components/admin/page-editor";

export default function NewPagePage() {
  return (
    <div>
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Page</h1>
        <p className="text-muted-foreground">Create a new static page</p>
      </div>
      <PageEditor />
    </div>
  );
}
