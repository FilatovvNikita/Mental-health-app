from flask import Flask, jsonify, request
from flask_cors import CORS
from db_config import get_db_connection
from auth_utils import hash_password, verify_password
import pymysql

app = Flask(__name__)
CORS(app)


# Ендпоінт для РЕЄСТРАЦІЇ
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()

    username = data.get("username")
    email = data.get("email")
    password = data.get("password")

    # Валідація вхідних даних
    if not username or not email or not password:
        return jsonify(
            {"status": "error", "message": "Будь ласка, заповніть всі поля"}
        ), 400

    password_hash = hash_password(password)

    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            # Перевіряємо, чи немає вже такого користувача
            cursor.execute(
                "SELECT id FROM users WHERE email = %s OR username = %s",
                (email, username),
            )
            if cursor.fetchone():
                return jsonify(
                    {
                        "status": "error",
                        "message": "Користувач з таким ім'ям або email вже існує",
                    }
                ), 400

            # Записуємо нового користувача в БД
            sql = (
                "INSERT INTO users (username, email, password_hash) VALUES (%s, %s, %s)"
            )
            cursor.execute(sql, (username, email, password_hash))
            connection.commit()

        connection.close()
        return jsonify(
            {"status": "success", "message": "Користувача успішно зареєстровано!"}
        ), 201

    except pymysql.MySQLError as e:
        return jsonify(
            {"status": "error", "message": f"Помилка бази даних: {str(e)}"}
        ), 500


# Ендпоінт для ВХОДУ (LOGIN)
@app.route("/api/login", methods=["POST"])
def login():
    data = request.get_json()

    email = data.get("email")
    password = data.get("password")

    if not email or not password:
        return jsonify({"status": "error", "message": "Введіть email та пароль"}), 400

    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            # Шукаємо користувача за email
            cursor.execute(
                "SELECT id, username, password_hash FROM users WHERE email = %s",
                (email,),
            )
            user = cursor.fetchone()

        connection.close()

        if user and verify_password(user["password_hash"], password):
            # Успішний вхід (поки що повертаємо дані користувача, згодом додамо JWT-токен)
            return jsonify(
                {
                    "status": "success",
                    "message": "Вхід успішний!",
                    "user": {"id": user["id"], "username": user["username"]},
                }
            ), 200
        else:
            return jsonify(
                {"status": "error", "message": "Неправильний email або пароль"}
            ), 401

    except pymysql.MySQLError as e:
        return jsonify(
            {"status": "error", "message": f"Помилка бази даних: {str(e)}"}
        ), 500


# 1. Отримати всі доступні активності (теги) для форми
@app.route("/api/activities", methods=["GET"])
def get_activities():
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            cursor.execute("SELECT id, name FROM activities")
            activities = cursor.fetchall()
        connection.close()

        return jsonify({"status": "success", "data": activities}), 200
    except pymysql.MySQLError as e:
        return jsonify({"status": "error", "message": f"Помилка БД: {str(e)}"}), 500


# 2. Зберегти новий запис настрою користувача
@app.route("/api/mood-logs", methods=["POST"])
def create_mood_log():
    data = request.get_json()

    user_id = data.get("user_id")
    mood_score = data.get("mood_score")
    notes = data.get("notes", "")
    activity_ids = data.get("activity_ids", [])  # Масив ID, наприклад: [1, 3]

    # Валідація
    if not user_id or not mood_score:
        return jsonify(
            {"status": "error", "message": " user_id та mood_score є обов'язковими"}
        ), 400

    if not (1 <= int(mood_score) <= 5):
        return jsonify(
            {"status": "error", "message": "Оцінка настрою має бути від 1 до 5"}
        ), 400

    connection = get_db_connection()
    try:
        # Стартуємо транзакцію для безпеки запису у дві таблиці
        connection.begin()
        with connection.cursor() as cursor:
            # Крок А: Записуємо сам настрій в mood_logs
            sql_mood = (
                "INSERT INTO mood_logs (user_id, mood_score, notes) VALUES (%s, %s, %s)"
            )
            cursor.execute(sql_mood, (user_id, mood_score, notes))

            # Отримуємо ID щойно створеного запису
            mood_log_id = cursor.lastrowid

            # Крок Б: Якщо користувач обрав активності, пов'язуємо їх у проміжній таблиці
            if activity_ids:
                sql_activity = "INSERT INTO mood_activities (mood_log_id, activity_id) VALUES (%s, %s)"
                # Формуємо список кортежів для масової вставки (bulk insert)
                bulk_data = [(mood_log_id, act_id) for act_id in activity_ids]
                cursor.executemany(sql_activity, bulk_data)

            # Підтверджуємо транзакцію, якщо все пройшло успішно
            connection.commit()

        return jsonify(
            {"status": "success", "message": "Запис настрою успішно збережено!"}
        ), 201

    except pymysql.MySQLError as e:
        # Скасовуємо всі зміни, якщо сталася помилка
        connection.rollback()
        return jsonify(
            {"status": "error", "message": f"Помилка при збереженні: {str(e)}"}
        ), 500
    finally:
        connection.close()


# 3. Отримати аналітику настрою користувача за останні 7 днів
@app.route("/api/analytics/<int:user_id>", methods=["GET"])
def get_analytics(user_id):
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            # Вибираємо дату та оцінку настрою за останні 7 днів
            sql = """
                SELECT DATE(created_at) as date, mood_score 
                FROM mood_logs 
                WHERE user_id = %s 
                ORDER BY created_at ASC 
                LIMIT 7
            """
            cursor.execute(sql, (user_id,))
            logs = cursor.fetchall()

        connection.close()

        # Форматуємо дату в зручний для фронтенду вигляд (наприклад, "2026-05-24")
        formatted_logs = []
        for log in logs:
            formatted_logs.append({"date": str(log["date"]), "mood": log["mood_score"]})

        return jsonify({"status": "success", "data": formatted_logs}), 200

    except pymysql.MySQLError as e:
        return jsonify({"status": "error", "message": f"Помилка БД: {str(e)}"}), 500


# 4. Отримати топ-тригери настрою (найкращі та найгірші фактори)
@app.route("/api/triggers/<int:user_id>", methods=["GET"])
def get_mood_triggers(user_id):
    try:
        connection = get_db_connection()
        with connection.cursor() as cursor:
            # А. Топ активностей при гарному настрої (score >= 4)
            sql_good = """
                SELECT a.name, COUNT(ma.activity_id) as count
                FROM mood_activities ma
                JOIN mood_logs ml ON ma.mood_log_id = ml.id
                JOIN activities a ON ma.activity_id = a.id
                WHERE ml.user_id = %s AND ml.mood_score >= 4
                GROUP BY ma.activity_id
                ORDER BY count DESC
                LIMIT 3
            """
            cursor.execute(sql_good, (user_id,))
            good_triggers = cursor.fetchall()

            # Б. Топ активностей при поганому настрої (score <= 2)
            sql_bad = """
                SELECT a.name, COUNT(ma.activity_id) as count
                FROM mood_activities ma
                JOIN mood_logs ml ON ma.mood_log_id = ml.id
                JOIN activities a ON ma.activity_id = a.id
                WHERE ml.user_id = %s AND ml.mood_score <= 2
                GROUP BY ma.activity_id
                ORDER BY count DESC
                LIMIT 3
            """
            cursor.execute(sql_bad, (user_id,))
            bad_triggers = cursor.fetchall()

        connection.close()

        return jsonify(
            {
                "status": "success",
                "good_factors": good_triggers,
                "bad_factors": bad_triggers,
            }
        ), 200

    except pymysql.MySQLError as e:
        return jsonify({"status": "error", "message": f"Помилка БД: {str(e)}"}), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
