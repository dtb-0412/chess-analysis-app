import React, { createContext, useContext, useReducer } from 'react';

import type { ReactNode } from 'react';
import type { Key } from 'chessground/types';

type Position = {
	fen: string;
	lastMove: Key[] | null;
};

type HistoryState = {
	index: number;
	history: Position[];
};

type HistoryAction = {
		type: 'UPDATE';
		item: Position
	} | {
		type: 'PLAYBACK';
		index: number
	} | {
		type: 'INIT';
		item: Position
	};

const getItem = (state: HistoryState, index: number): Position => {
	return state.history[index] ?? state.history[state.index];
};

const historyReducer = (state: HistoryState, action: HistoryAction): HistoryState => {
	switch (action.type) {
		case 'UPDATE': {
			console.log(`UPDATE History: FEN = ${action.item.fen} - Last move = ${action.item.lastMove}`);
			// Check for repeat position
			const currentPosition = state.history[state.index];
			if (currentPosition.fen === action.item.fen) {
				return state;
			}
			// Update history
			const newIndex = state.index + 1;
			const newHistory = newIndex === state.history.length
				? [...state.history]
				: state.history.slice(0, newIndex);
			newHistory.push({
				fen: action.item.fen,
				lastMove: action.item.lastMove ? [...action.item.lastMove] : null
			});
			return {
				index: newIndex,
				history: newHistory
			}
		}
		case 'PLAYBACK': {
			console.log(`PLAYBACK History: index = ${action.index}`);
			if (
				action.index < 0 ||
				action.index >= state.history.length ||
				action.index === state.index
			) {
				return state;
			}

			return {
				...state,
				index: action.index
			};
		}
		case 'INIT': {
			if (
				state.history.length === 1 &&
				state.history[0].fen === action.item.fen
			) {
				return state;
			}
			return {
				index: 0,
				history: [{
					fen: action.item.fen,
					lastMove: action.item.lastMove ? [...action.item.lastMove] : null
				}]
			};
		}
		default:
			return state;
	}
};

const HistoryContext = createContext<[state: HistoryState, dispatch: React.Dispatch<HistoryAction>] | null>(null);

const HistoryProvider = ({ children }: { children: ReactNode }) => {
	/**
	 * Currently handling linear chess history with basic crud features
	 * Later, this will be replaced with a tree-like history structure
	 */
	const [state, dispatch] = useReducer(historyReducer, {
		index: -1,
		history: [],
	});

	return (
		<HistoryContext.Provider value={[state, dispatch]}>
			{children}
		</HistoryContext.Provider>
	);
};

const printHistory = (state: HistoryState, index?: number) => {
	if (index !== undefined) {
		const item = state.history[index];
		console.log(`History index ${index}:\nFEN = ${item.fen}\nLast move = ${item.lastMove}`);
		return;
	}
	console.log('Full History:');
	for (const item of state.history) {
		console.log(`FEN = ${item.fen}\nLast move = ${item.lastMove}`);
	}
};

const useHistory = () => useContext(HistoryContext)!;

export { HistoryProvider, useHistory, getItem, printHistory };
export type { Position, HistoryState };