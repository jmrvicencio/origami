import { useAtomValue, useSetAtom } from 'jotai';
import { modalAtom } from './modalAtom.ts';
import React, {
	ChangeEvent,
	KeyboardEvent,
	MouseEvent,
	ReactNode,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
} from 'react';
import { AnchorPositions, BigModal, MenuModal, Modal as ModalType } from './modal.types.js';
import { useModal } from './useModal.ts';
import { ZINDEX } from '@/config/zindex.ts';
import { ScrollLockAtom } from '@/store/store.ts';
import { useScroll, motion, useTransform } from 'motion/react';

const preventClick = (e: MouseEvent) => {
	e.stopPropagation();
	e.preventDefault();
};

// region Menu Modal

const MenuModalElement = ({ modal }: { modal: MenuModal }) => {
	const modalRef = useRef<HTMLDivElement>(null);
	const { scrollY } = useScroll();
	const { resetModal } = useModal();
	const [position, setPosition] = useState<React.CSSProperties>({});

	useLayoutEffect(() => {
		if (!modal.anchor)
			setPosition({
				top: '50%',
				left: '50%',
				transform: 'translate(-50%, -50%)',
			});
		else {
			const anchor = modal.anchor;
			const offset = anchor.offset ?? 0;
			const refRect = anchor.ref.current!.getBoundingClientRect();
			const modalWidth = modalRef.current?.getBoundingClientRect().width ?? 0;

			setPosition({
				top: anchor.anchor == AnchorPositions.Bottom ? refRect.bottom + offset : 0,
				left: refRect.right - modalWidth,
			});
		}
	}, [modalRef]);

	console.log(position);

	return (
		<motion.div
			ref={modalRef}
			onClick={preventClick}
			className="bg-folds-700 absolute flex w-fit flex-col rounded-2xl px-8"
			style={{ ...position }}
		>
			{modal.items.map((item, i) => (
				<div
					key={i}
					className="cursor-pointer py-2"
					onClick={() => {
						if (item.action?.() == true) return;
						resetModal();
					}}
				>
					{item.option}
				</div>
			))}
		</motion.div>
	);
};

//region Big Menu Modal

const RenameLabel = ({
	value,
	renaming,
	setRenaming,
}: {
	value: string;
	renaming: boolean;
	setRenaming: (state: boolean) => any;
}) => {
	const [text, setText] = useState(value);
	const inputRef = useRef<HTMLInputElement>(null);

	useEffect(() => {
		if (renaming == true) {
			inputRef.current?.focus();
			inputRef.current?.select();
		}
	}, [renaming]);

	const handleChanged = (e: ChangeEvent<HTMLInputElement>) => {
		setText(e.target.value);
	};

	const handleSubmit = () => {
		setRenaming(false);
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Escape') setRenaming(false);
		if (e.key === 'Enter') setRenaming(false);
	};

	const handleBlur = () => {
		setRenaming(false);
	};

	return !renaming ? (
		<h3 onClick={() => setRenaming(true)} className="pt-2 pb-4 text-xl font-bold">
			{text}
		</h3>
	) : (
		<input
			ref={inputRef}
			id="rename-input"
			className="m-0 mt-2 mb-4 min-w-0 flex-1 text-center text-xl font-bold outline-0"
			type="text"
			onSubmit={handleSubmit}
			onKeyDown={handleKeyDown}
			onChange={handleChanged}
			onBlur={handleBlur}
			value={text}
		/>
	);
};

const BigModalElement = ({ modal }: { modal: BigModal }) => {
	const [renaming, setRenaming] = useState(false);
	const modalRef = useRef<HTMLDivElement>(null);
	const { scrollY } = useScroll();
	const top = useTransform(scrollY, (y) => `calc(50vh + ${y}px)`);
	const { resetModal } = useModal();

	return (
		<motion.div
			ref={modalRef}
			onClick={preventClick}
			className="bg-folds-700 absolute left-1/2 flex w-64 min-w-64 -translate-x-1/2 -translate-y-1/2
				flex-col justify-stretch rounded-2xl px-8 py-4 text-center"
			style={{ top }}
		>
			<RenameLabel value={modal.title} renaming={renaming} setRenaming={setRenaming} />
			<div className="cursor-pointer py-2" onClick={() => setRenaming((prev) => !prev)}>
				Rename
			</div>
			{modal.items.map((item, i) => (
				<div
					key={i}
					className="cursor-pointer py-2"
					onClick={() => {
						if (item.action?.() == true) return;
						resetModal();
					}}
				>
					{item.option}
				</div>
			))}
		</motion.div>
	);
};

// region Main

const Modal = () => {
	const modal = useAtomValue(modalAtom);
	const setScrollLock = useSetAtom(ScrollLockAtom);
	const { scrollY } = useScroll();
	const { resetModal } = useModal();
	const [overlayHeight, setOverlayHeight] = useState<number>(0);
	const top = useTransform(scrollY, (y) => `${y}px`);

	useLayoutEffect(() => {
		if (modal !== undefined) {
			setOverlayHeight(document.documentElement.scrollHeight);
		}
	}, [modal]);

	// Lock Scroll
	useLayoutEffect(() => {
		setScrollLock(modal !== undefined);
		if (modal !== undefined) {
			document.body.style.overflow = 'hidden';
			document.body.style.scrollbarGutter = 'stable';
		} else {
			document.body.style.overflow = '';
			document.body.style.paddingRight = '';
			document.body.style.scrollbarGutter = '';
		}

		return () => {
			document.body.style.overflow;
		};
	}, [modal]);

	if (!modal) return <></>;
	const hasOverlay = modal.overlay !== false ? 'overlay' : '';

	let modalElement: ReactNode;

	switch (modal.type) {
		case 'menu':
			modalElement = <MenuModalElement modal={modal} />;
			break;
		case 'big-menu':
		case 'big-menu-rename':
			modalElement = <BigModalElement modal={modal} />;
			break;
		default:
			throw new Error('Modal type out of scope.');
	}

	const handleOverlayClicked = () => {
		resetModal();
	};

	return (
		<motion.div
			id="modal-overlay"
			className={`${hasOverlay} [.overlay]:bg-folds-900/80 absolute w-full`}
			style={{ zIndex: ZINDEX.modal, height: overlayHeight }}
			onClick={handleOverlayClicked}
		>
			{modalElement}
		</motion.div>
	);
};

export default Modal;
