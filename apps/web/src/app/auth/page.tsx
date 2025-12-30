import { useState } from 'react';
import { signIn, signUp } from '@reflective/api';

export default function AuthPage() {
    const [mode, setMode] = useState<'signin' | 'signup'>('signin');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (mode === 'signin') {
                const { error } = await signIn(email, password);
                if (error) throw error;
                window.location.href = '/journal';
            } else {
                const { error } = await signUp(email, password);
                if (error) throw error;
                setMode('signin');
            }
        } catch (err: any) {
            setError(err.message || 'Authentication failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <form onSubmit={handleSubmit} className="bg-white dark:bg-gray-800 p-8 rounded-xl shadow-lg w-full max-w-sm">
                <h2 className="text-2xl font-bold mb-6 text-center">
                    {mode === 'signin' ? 'Sign In' : 'Sign Up'}
                </h2>
                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full mb-4 p-3 rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    required
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full mb-6 p-3 rounded border border-gray-300 dark:border-gray-700 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    required
                />
                {error && <div className="text-red-500 mb-4 text-center">{error}</div>}
                <button
                    type="submit"
                    className="w-full py-3 rounded bg-primary-600 text-white font-semibold hover:bg-primary-700 transition-colors mb-4"
                    disabled={loading}
                >
                    {loading ? 'Loading...' : mode === 'signin' ? 'Sign In' : 'Sign Up'}
                </button>
                <div className="text-center">
                    {mode === 'signin' ? (
                        <span>
                            Don&apos;t have an account?{' '}
                            <button type="button" className="text-primary-600 hover:underline" onClick={() => setMode('signup')}>
                                Sign Up
                            </button>
                        </span>
                    ) : (
                        <span>
                            Already have an account?{' '}
                            <button type="button" className="text-primary-600 hover:underline" onClick={() => setMode('signin')}>
                                Sign In
                            </button>
                        </span>
                    )}
                </div>
            </form>
        </div>
    );
}
