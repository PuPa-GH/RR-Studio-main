import Link from 'next/link';
import { FileQuestion } from 'lucide-react';

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4">
            <FileQuestion size={48} className="text-gray-500 mb-4" />
            <h2 className="text-xl font-bold mb-2">Page Not Found</h2>
            <p className="text-gray-400 mb-6">Could not find requested resource</p>
            <Link
                href="/"
                className="px-4 py-2 bg-brand-primary text-white rounded hover:bg-blue-600 transition-colors"
            >
                Return Home
            </Link>
        </div>
    );
}
