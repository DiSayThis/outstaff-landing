'use client';

import { useEffect, useRef, useState } from 'react';

import { motion } from 'framer-motion';
import Image from 'next/image';

import { IModalData, IOutstaffCard, IOutstaffData } from '@/shared/types/typesStrapi';
import Card from '@/shared/ui/Card';
import MarkdownRenderer from '@/shared/ui/MarkdownRenderer';
import Modal from '@/shared/ui/Modal';
import FileForm from '@/features/FileForm/FileForm';
import TechLogos from '@/features/TechStack/TechLogos/TechLogos';
import WorkTimeCalculator from '@/features/WorkTimeCalculator';

import AnimatedSectionPage from '../AnimatedSectionPage';
import styles from './OutstaffSection.module.scss';

type OutstaffRole = Omit<IOutstaffCard, 'id' | 'techCards'> & {
	techCards?: IOutstaffCard['techCards'];
};

const defaultOutstaffRoles: OutstaffRole[] = [
	{
		title: 'Frontend-разработчик',
		description:
			'Подключаем frontend-разработчика, который быстро разберется в продукте, аккуратно встроится в команду и превратит требования в быстрый, понятный интерфейс.',
		image: { url: '/images/specialists/frontend.webp' },
		calculation: {
			defaultRate: 4100,
			minHours: 30,
			maxHours: 250,
			thresholds: [
				{ hours: 50, rate: 4000 },
				{ hours: 200, rate: 3500 },
			],
		},
		techCards: [
			{ name: 'React', image: { url: '/images/techLogo/react-2.svg' } },
			{ name: 'Next.js', image: { url: '/images/techLogo/next-js.svg' } },
			{ name: 'JavaScript', image: { url: '/images/techLogo/javascript.svg' } },
			{ name: 'TypeScript', image: { url: '/images/techLogo/typescript.svg' } },
			{ name: 'Redux', image: { url: '/images/techLogo/redux.svg' } },
			{ name: 'Zustand', image: { url: '/images/techLogo/zustand.svg' } },
			{ name: 'Sass', image: { url: '/images/techLogo/sass.svg' } },
			{ name: 'Tailwind CSS', image: { url: '/images/techLogo/tailwindcss.svg' } },
			{ name: 'Vite', image: { url: '/images/techLogo/vitejs.svg' } },
			{ name: 'Jest', image: { url: '/images/techLogo/Jest.svg' } },
			{ name: 'ESLint', image: { url: '/images/techLogo/eslint-1.svg' } },
			{ name: 'Figma', image: { url: '/images/techLogo/figma_1.svg' } },
		],
	},
	{
		title: 'Backend-разработчик',
		description:
			'Подключаем backend-разработчика для надежных API, интеграций и бизнес-логики: с понятными контрактами, контролем ошибок и заделом для роста нагрузки.',
		image: { url: '/images/specialists/backend.webp' },
		calculation: {
			defaultRate: 4200,
			minHours: 30,
			maxHours: 250,
			thresholds: [
				{ hours: 50, rate: 4000 },
				{ hours: 200, rate: 3500 },
			],
		},
		techCards: [
			{ name: 'C#', image: { url: '/images/techLogo/csharp.svg' } },
			{ name: '.NET Core', image: { url: '/images/techLogo/dot-net-core.svg' } },
			{ name: 'Node.js', image: { url: '/images/techLogo/nodejs-icon.svg' } },
			{ name: 'NestJS', image: { url: '/images/techLogo/nestjs.svg' } },
			{ name: 'RabbitMQ', image: { url: '/images/techLogo/rabbitmq.svg' } },
			{ name: 'Kafka', image: { url: '/images/techLogo/kafka.svg' } },
			{ name: 'Redis', image: { url: '/images/techLogo/redis.svg' } },
			{ name: 'PostgreSQL', image: { url: '/images/techLogo/postgresql.svg' } },
			{ name: 'Prisma', image: { url: '/images/techLogo/prisma-3.svg' } },
			{ name: 'Sequelize', image: { url: '/images/techLogo/sequelize.svg' } },
			{ name: 'MongoDB', image: { url: '/images/techLogo/mongodb-icon-1.svg' } },
			{ name: 'MySQL', image: { url: '/images/techLogo/mysql-logo-pure.svg' } },
			{ name: 'Docker', image: { url: '/images/techLogo/docker.svg' } },
			{ name: 'Swagger', image: { url: '/images/techLogo/swagger.svg' } },
		],
	},
	{
		title: 'QA-инженер',
		description:
			'Подключаем QA-инженера, чтобы критичные пользовательские сценарии и интеграции были проверены до релиза, а команда выпускала изменения увереннее и предсказуемее.',
		image: { url: '/images/specialists/analytic.webp' },
		calculation: {
			defaultRate: 3200,
			minHours: 30,
			maxHours: 250,
			thresholds: [
				{ hours: 50, rate: 3000 },
				{ hours: 200, rate: 2800 },
			],
		},
		techCards: [
			{ name: 'Jest', image: { url: '/images/techLogo/Jest.svg' } },
			{ name: 'JavaScript', image: { url: '/images/techLogo/javascript.svg' } },
			{ name: 'TypeScript', image: { url: '/images/techLogo/typescript.svg' } },
			{ name: 'Swagger', image: { url: '/images/techLogo/swagger.svg' } },
			{ name: 'PostgreSQL', image: { url: '/images/techLogo/postgresql.svg' } },
			{ name: 'Docker', image: { url: '/images/techLogo/docker.svg' } },
			{ name: 'GitHub Actions', image: { url: '/images/techLogo/github.svg' } },
			{ name: 'GitLab CI/CD', image: { url: '/images/techLogo/gitlab.svg' } },
			{ name: 'Grafana', image: { url: '/images/techLogo/grafana.svg' } },
		],
	},
];

export default function OutstaffSection({
	data,
	dataModal,
}: {
	data?: IOutstaffData;
	dataModal?: IModalData;
}) {
	const outstaffRoles: OutstaffRole[] =
		data?.outstaffCards && data.outstaffCards.length > 0
			? data.outstaffCards
			: defaultOutstaffRoles;
	const [activeIndex, setActiveIndex] = useState(0);
	const intervalRef = useRef<NodeJS.Timeout | null>(null);
	const [isOpenModal, setIsOpenModal] = useState(false);
	const handleCloseModal = () => setIsOpenModal(false);
	const handleOpenModal = () => {
		stopTimer();
		setIsOpenModal(true);
	};

	// Функция запуска таймера
	const startTimer = () => {
		// Чистим, если есть
		if (intervalRef.current) clearInterval(intervalRef.current);
		// Запускаем заново
		intervalRef.current = setInterval(() => {
			setActiveIndex((prev) => (prev + 1) % outstaffRoles.length);
		}, 3000);
	};

	const stopTimer = () => {
		if (intervalRef.current) clearInterval(intervalRef.current);
	};
	// Запускаем при монтировании
	useEffect(() => {
		startTimer();
		return () => {
			stopTimer();
		};
	}, []);

	// Обработчик клика по вкладке
	const handleTabClick = (index: number) => {
		setActiveIndex(index);
		stopTimer();
	};

	const [selectedHours, setSelectedHours] = useState(0);
	const onChangeHours = (hours: number) => {
		setSelectedHours(hours);
	};
	return (
		<AnimatedSectionPage className={styles.outstaff}>
			<div className={styles.outstaff__container}>
				{/* Левая часть */}
				<div className={styles.outstaff__left}>
					<h2 className={styles.outstaff__title}>{data?.title ?? 'OUTSTAFF специалистов'}</h2>
					<div className={styles.outstaff__subtitle}>
						<MarkdownRenderer
							content={
								data?.description ??
								'Подберём опытных экспертов, которые быстро вольются в ваш проект и усилят команду.'
							}
						/>
					</div>

					{/* Вкладки */}
					<div className={styles.outstaff__tabs}>
						{outstaffRoles.map((role, i) => (
							<button
								key={'outstaff-tab-' + i}
								onClick={() => handleTabClick(i)}
								className={`${styles.outstaff__tab} ${
									i === activeIndex ? styles['outstaff__tab--active'] : ''
								}`}
							>
								{role?.title}
							</button>
						))}
					</div>

					{/* Анимированный контент */}
					<div className={styles.outstaff__contentWrapper}>
						<div className={styles.outstaff__contentWrapper}>
							{outstaffRoles.map((role, i) => (
								<motion.div
									key={'outstaff-' + i + '-top'}
									initial={{ opacity: 0, x: 20 }}
									animate={{
										opacity: i === activeIndex ? 1 : 0,
										x: i === activeIndex ? 0 : -20,
									}}
									transition={{ duration: 0.5 }}
									style={{
										width: '100%',
										pointerEvents: i === activeIndex ? 'auto' : 'none',
										gridArea: '1 / 1',
									}}
									className={styles.outstaff__content}
								>
									{/* Верх — описание */}
									<div className={styles.content__description}>
										<p>{role.description}</p>
									</div>
								</motion.div>
							))}
						</div>

						{/* Калькулятор — не анимируется */}
						<Card className={styles.calculator}>
							<WorkTimeCalculator
								{...outstaffRoles[activeIndex]?.calculation}
								onChangeHours={onChangeHours}
								buttonClick={handleOpenModal}
								onClick={stopTimer}
							/>
						</Card>

						<div className={styles.outstaff__contentWrapper}>
							{outstaffRoles.map((role, i) => (
								<motion.div
									key={'outstaff-' + i + '-bottom'}
									initial={{ opacity: 0, x: 20 }}
									animate={{
										opacity: i === activeIndex ? 1 : 0,
										x: i === activeIndex ? 0 : -20,
									}}
									transition={{ duration: 0.5 }}
									style={{
										width: '100%',
										pointerEvents: i === activeIndex ? 'auto' : 'none',
										gridArea: '1 / 1',
									}}
									className={styles.outstaff__content}
								>
									{/* Низ — технологии */}
									{role.techCards && role?.techCards?.length > 0 && (
										<div className={styles.outstaff__tech}>
											<h3 className={styles.content__title}>Технологии:</h3>
											<TechLogos techItems={role.techCards} sizeLogo={50} />
										</div>
									)}
								</motion.div>
							))}
						</div>
					</div>
				</div>

				{/* Правая часть */}
				<div className={styles.outstaff__right}>
					{outstaffRoles.map((role, i) => (
						<motion.div
							key={'outstaff-image-' + i}
							initial={{ opacity: 0, x: -20 }}
							animate={{
								opacity: i === activeIndex ? 1 : 0,
								x: i === activeIndex ? 0 : 20,
								zIndex: i === activeIndex ? 1 : 0,
							}}
							transition={{ duration: 0.6 }}
							style={{
								width: '100%',
								pointerEvents: i === activeIndex ? 'auto' : 'none',
								position: i === activeIndex ? 'relative' : 'absolute',
								inset: i === activeIndex ? 'unset' : 0,
							}}
							className={styles.outstaff__imageWrapper}
						>
							<Image
								src={role.image.url}
								alt={role?.title}
								width={800}
								height={600}
								className={styles.outstaff__image}
								sizes="600px"
								priority={i === 0}
							/>
						</motion.div>
					))}
				</div>
			</div>
			<Modal isOpen={isOpenModal} onClose={handleCloseModal}>
				<FileForm
					onSubmit={handleCloseModal}
					text={
						dataModal ?? {
							title:
								'Подобрать специалиста: ' +
								outstaffRoles[activeIndex]?.title +
								' на ' +
								selectedHours +
								' часов',
							description:
								'Профессионалы своего дела уже готовы вам помочь. Можете файлом приложить ТЗ или требования.',
						}
					}
				/>
			</Modal>
		</AnimatedSectionPage>
	);
}
