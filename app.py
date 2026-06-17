from flask import Flask, render_template, request, jsonify

app = Flask(__name__)


def check_winner(board):
    wins = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8],
        [0, 3, 6], [1, 4, 7], [2, 5, 8],
        [0, 4, 8], [2, 4, 6]
    ]

    for combo in wins:
        a, b, c = combo
        if board[a] == board[b] == board[c] and board[a] != "":
            return board[a]

    if "" not in board:
        return "Draw"

    return None


def minimax(board, depth, is_maximizing, ai, human):
    result = check_winner(board)

    if result == ai:
        return 10 - depth
    elif result == human:
        return depth - 10
    elif result == "Draw":
        return 0

    if is_maximizing:
        best = float('-inf')

        for i in range(9):
            if board[i] == "":
                board[i] = ai
                score = minimax(board, depth + 1, False, ai, human)
                board[i] = ""
                best = max(best, score)

        return best

    else:
        best = float('inf')

        for i in range(9):
            if board[i] == "":
                board[i] = human
                score = minimax(board, depth + 1, True, ai, human)
                board[i] = ""
                best = min(best, score)

        return best


def best_move(board, ai, human):
    best_score = float('-inf')
    move = -1

    for i in range(9):
        if board[i] == "":
            board[i] = ai
            score = minimax(board, 0, False, ai, human)
            board[i] = ""

            if score > best_score:
                best_score = score
                move = i

    return move


@app.route("/")
def home():
    return render_template("index.html")


@app.route("/computer_move", methods=["POST"])
def computer_move():
    data = request.get_json()

    board = data["board"]
    human = data["player"]
    ai = "O" if human == "X" else "X"

    # Check if player already ended the game
    winner = check_winner(board)

    if winner is None:
        move = best_move(board, ai, human)

        if move != -1:
            board[move] = ai

        winner = check_winner(board)

    return jsonify({
        "board": board,
        "winner": winner
    })


if __name__ == "__main__":
    app.run(debug=True)