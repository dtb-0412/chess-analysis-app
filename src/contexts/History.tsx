import React, { createContext, useContext, useReducer } from 'react';

import type { ReactNode } from 'react';
import type { Key } from 'chessground/types';

type HistoryItem = {
	fen: string;
	lastMove: Key[] | null;
};

type HistoryState = {
	index: number;
	history: HistoryItem[];
};

type HistoryAction =
	| { type: 'UPDATE'; index?: number; item: HistoryItem }
	| { type: 'GO_TO'; index: number }
	| { type: 'INIT'; item: HistoryItem };

const getItem = (state: HistoryState, index?: number): HistoryItem => {
	return state.history[index ?? state.index] ?? state.history[state.index];
};

const historyReducer = (
	state: HistoryState,
	action: HistoryAction
): HistoryState => {
	switch (action.type) {
		case 'UPDATE': {
			const target = action.index ?? state.index;
			if (target < 0 || target >= state.history.length) {
				return state;
			}
			// Check for repeat position
			const newIndex = target + 1;
			const currentPosition = state.history[state.index];
			if (currentPosition.fen === action.item.fen) {
				return state;
			}
			// Append new item
			if (newIndex === state.history.length) {
				return {
					index: newIndex,
					history: [...state.history, action.item],
				};
			}
			// Slice history from index before appending new item
			const newHistory = state.history.slice(0, newIndex);
			newHistory.push(action.item);
			return {
				index: newIndex,
				history: newHistory,
			};
		}
		case 'GO_TO': {
			if (
				action.index < 0 ||
				action.index >= state.history.length ||
				action.index === state.index
			) {
				return state;
			}
			return { ...state, index: action.index };
		}
		case 'INIT': {
			if (
				state.history.length === 1 &&
				state.history[0].fen === action.item.fen
			) {
				return state;
			}
			return { index: 0, history: [action.item] };
		}
		default:
			return state;
	}
};

const HistoryContext = createContext<
	[state: HistoryState, dispatch: React.Dispatch<HistoryAction>] | null
>(null);

const HistoryProvider = ({ children }: { children: ReactNode }) => {
	/**
	 * Currently handling linear chess history with basic crud features
	 * Later, this will be replaced with a tree-like history structure, and every moves the user make will add a new value to an existing node or create a new node/branch in the history tree. CRUD operations will also be updated.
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

const useHistory = () => useContext(HistoryContext)!;

export { HistoryProvider, useHistory, getItem };
export type { HistoryItem, HistoryState };
