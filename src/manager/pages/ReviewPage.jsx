import { useParams } from "react-router-dom";

export default function ReviewPage() {
  const { leadId } = useParams();

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <header className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Review Lead</h1>
        <p className="text-sm text-gray-500">Review details for Lead ID: {leadId}</p>
      </header>

      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-lg font-semibold text-gray-800">Lead Details</h2>
        <p className="text-sm text-gray-600">Details for lead with ID: {leadId} will be displayed here.</p>
      </div>
    </div>
  );
}
