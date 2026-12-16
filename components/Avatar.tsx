import React from 'react';

interface AvatarProps {
    name: string;
    src?: string;
    className?: string;
    /** Rounded square (company logos) instead of a circle (people). */
    square?: boolean;
}

/** Shows the image when one exists, otherwise the initials. Never a placeholder photo. */
const Avatar: React.FC<AvatarProps> = ({ name, src, className = 'w-10 h-10', square = false }) => {
    const shape = square ? 'rounded-lg' : 'rounded-full';
    if (src) {
        return <img src={src} alt={name} className={`${className} ${shape} object-cover`} />;
    }
    const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map(part => part[0].toUpperCase()).join('') || '?';
    return (
        <span aria-label={name} className={`${className} ${shape} inline-flex flex-shrink-0 items-center justify-center bg-indigo-100 font-bold text-indigo-700`}>
            {initials}
        </span>
    );
};

export default Avatar;
