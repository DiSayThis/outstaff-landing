'use client';

import { FC, ReactNode, useRef } from 'react';

import clsx from 'clsx';
import { motion, useInView } from 'framer-motion';

interface IAnimatedSectionPageProps {
	children?: ReactNode;
	className?: string;
	id?: string;
}

const AnimatedSectionPage: FC<IAnimatedSectionPageProps> = ({
	children,
	className,
	id,
	...rest
}) => {
	const ref = useRef<HTMLElement>(null);

	const isInView = useInView(ref, { once: true, amount: 0.2 });

	return (
		<motion.section
			ref={ref}
			id={id}
			initial={{ opacity: 0, scale: 0.96, y: 10 }}
			animate={isInView ? { opacity: 1, scale: 1, y: 0 } : undefined}
			transition={{ duration: 0.45, ease: 'easeOut' }}
			className={clsx(className)}
			{...rest}
		>
			{children}
		</motion.section>
	);
};

export default AnimatedSectionPage;
