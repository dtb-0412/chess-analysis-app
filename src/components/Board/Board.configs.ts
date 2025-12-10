import { type Color } from 'chessground/types'
import type { BoardTheme, PieceTheme } from '../../utils/Theme'

export interface chessgroundConfig {
    orientation?: Color; // Board orientation
    coordinates?: boolean; // Include coordinates attributes
    viewOnly?: boolean; // The user can interact with the board
    disableContextMenu?: boolean; // Disable right-click context menu on the board
    resizable?: boolean; // Listen to resize events to adjust the board size
    highlight?: {
        lastMove?: boolean; // Highlight last move squares
        check?: boolean // Highlight king in check
    };
    animation?: {
        enabled?: boolean; // Show piece move animations
        duration?: number // Animation duration in ms
    };
    movable?: {
        free?: boolean; // All moves are valid (for board editor)
        color?: 'white' | 'black' | 'both'; // Which color can move
        showDests?: boolean; // Show valid moves
    };
    draggable?: {
        enabled?: boolean; // Allow moves & premoves to use drag'n drop
        showGhost?: boolean; // Show ghost of piece being dragged
        deleteOnDropOff?: boolean // Delete a piece when it is dropped off the board
    };
    selectable?: {
        enabled?: boolean // Disable to enforce dragging over click-click move
    };
    drawable?: {
        enabled?: boolean; // Can draw arrows and shapes on the board
        visible?: boolean; // Show drawings
        defaultSnapToValidMove?: boolean; // Arrows snap to valid move squares by default
        eraseOnClick?: boolean; // Erase all drawings on left click
    }
};

const chessgroundConfig = {
    orientation: 'white' as Color,
    coordinates: true,
    viewOnly: false,
    disableContextMenu: true,
    resizable: true,
    highlight: {
        lastMove: true,
        check: true
    },
    animation: {
        enabled: true,
        duration: 200
    },
    movable: {
        free: false,
        color: 'white',
        showDests: true,
        rookCastle: true
    },
    draggable: {
        enabled: true,
        showGhost: true,
        deleteOnDropOff: false
    },
    selectable: {
        enabled: true
    },
    drawable: {
        enabled: true,
        visible: true,
        defaultSnapToValidMove: true,
        eraseOnClick: true,
    }
};

export default chessgroundConfig;