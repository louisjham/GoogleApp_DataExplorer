
import React from 'react';
import Header from './Header';
import { LoaderIcon } from './icons/LoaderIcon';

interface InitialLoaderProps {
    message: string;
    subMessage: string;
}

const InitialLoader: React.FC<InitialLoaderProps> = ({ message, subMessage }) => (
    <div className="min-h-screen bg-brand-secondary font-sans text-brand-text flex flex-col">
        <Header />
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4">
            <LoaderIcon className="w-16 h-16 animate-spin text-brand-accent" />
            <p className="mt-4 text-xl font-semibold">{message}</p>
            <p className="text-brand-subtle">{subMessage}</p>
        </div>
    </div>
);

export default InitialLoader;
