import { roleToChar, COLORS, ROLES } from 'chessops';
import type { Color, Role } from 'chessground/types';

export const BOARD_THEMES = [
	'8-Bit',
	'Bases',
	'Blue',
	'Brown',
	'Bubble Gum',
	'Burled Wood',
	'Checkers',
	'Dash',
	'Denim',
	'Emperador',
	'Green',
	'Green Ice',
	'Icy Sea',
	'Light',
	'Light Bases',
	'Maple',
	'Marble',
	'Metal',
	'Neon',
	'Neon Blue',
	'Newspapers',
	'Parchment',
	'Purple',
	'Red',
	'Sky',
	'Stone',
	'Tournament',
	'Translucent',
	'Walnut'
] as const;

export const PIECE_THEMES = [
	'3D Jade',
	'3D Metal',
	'3D Neo',
	'3D Staunton',
	'8-Bit',
	'Alpha',
	'Anarcandy',
	'Bases',
	'Beas',
	'Cardinal',
	'Cases',
	'Cburnett',
	'Chessnut',
	'Chicago',
	'Classic',
	'Dusk',
	'Game Room',
	'Glass',
	'Light',
	'Light Wood',
	'Luca',
	'Marble',
	'Medival',
	'Merida',
	'Modern',
	'Neo',
	'Neo Wood',
	'Ocean',
	'Oslo',
	'Rabac',
	'Royale',
	'Star War',
	'Staunty',
	'Tigers',
	'Vintage',
	'Wood'
] as const;

export type BoardTheme = (typeof BOARD_THEMES)[number];
export type PieceTheme = (typeof PIECE_THEMES)[number];

export const getBoardImageUrl = (theme: BoardTheme): string => {
	return `/images/boards/${theme}.png`;
};

export const getPieceImageUrl = (theme: PieceTheme, color: Color, role: Role): string => {
	return `/images/pieces/${theme}/${color[0]}${roleToChar(role)}.png`;
};

export const applyBoardTheme = (theme: BoardTheme) => {
	const root = document.documentElement;
	root.style.setProperty('--board-bg', `url('${getBoardImageUrl(theme)}')`);
}

export const applyPieceTheme = (theme: PieceTheme) => {
	const root = document.documentElement;
	for (const color of COLORS) {
		for (const role of ROLES) {
			root.style.setProperty(`--piece-${color}-${role}`, `url('${getPieceImageUrl(theme, color, role)}')`);
		}
	}
}