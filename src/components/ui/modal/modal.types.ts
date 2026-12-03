import { LucideIcon } from 'lucide-react';
import { ReactNode, RefObject } from 'react';

export enum AnchorPositions {
	Top,
	Bottom,
	Left,
	Right,
}

export enum AnchorAlignment {
	Start,
	Center,
	End,
}

interface BaseModal {
	overlay?: boolean;
}

interface IOverlay {
	overlay?: boolean;
}

interface IScrollLock {
	overlay?: boolean;
}

// interface IPositionable {
// 	anchorRef?: RefObject;
// 	anchor?: AnchorPositions;
// 	alignment?: AnchorAlignment;
// 	offset?: number;
// }

interface Anchor {
	ref: RefObject<HTMLElement | null>;
	anchor: AnchorPositions;
	alignment: AnchorAlignment;
	offset?: number;
}

interface MenuItem {
	option: string;
	icon?: LucideIcon;
	action?: () => any; // if you return true on the action, reset modal will not be called
}

interface PopupItem {
	option: string;
	action?: () => any;
}

export interface MenuModal extends IOverlay, IScrollLock {
	type: 'menu';
	items: MenuItem[];
	anchor?: Anchor;
}

export interface PopupModal extends IOverlay, IScrollLock {
	type: 'popup';
	title: string;
	body: string;
}

export interface BigModal extends Omit<MenuModal, 'type'> {
	type: 'big-menu' | 'big-menu-rename';
	title: string;
}

export type Modal = MenuModal | PopupModal | BigModal;
