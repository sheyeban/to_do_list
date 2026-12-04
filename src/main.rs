use axum::{Json, Router, http::StatusCode, routing::{get, post, put}, extract::Path};
use tower_http::{cors::CorsLayer};
use serde::{Deserialize, Serialize};
use rusqlite::{Connection, params};

#[tokio::main]
async fn main() {
    let conn = Connection::open("todo.db").unwrap();
    conn.execute("INSERT OR IGNORE INTO role (id, name) VALUES (1, 'user'), (2, 'admin')", []).unwrap();
    conn.execute("INSERT OR IGNORE INTO status (id, name) VALUES (1, 'In progress'), (2, 'Done'), (3, 'Overdue')", []).unwrap();
    conn.execute("UPDATE user SET role_id = 2 WHERE login = 'nosleep'", []).unwrap();
    let app = Router::new()
    .route("/log_in", post(log_in))
    .route("/sign_up", post(sign_up))
    .route("/tasks", get(get_tasks).post(create_task))
    .route("/tasks/{id}", put(update_task).delete(delete_task))
    .route("/users", get(get_users))
    .route("/users/{id}", get(get_user_by_id).put(update_user).delete(delete_user))
    .layer(CorsLayer::permissive());
    
    let listener = tokio::net::TcpListener::bind("0.0.0.0:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}

#[derive(Serialize, Deserialize)]
struct Data {
    login: String,
    password: String,
}

#[derive(Serialize, Deserialize)]
struct DataResponse {
    id: i32,
    role_id: i32,
    login: String,
}

#[derive(Serialize, Deserialize)]
struct Task {
    id: i32,
    user_id: i32,
    name: String,
    description: String,
    deadline: String,
    status_id: i32,
}

#[derive(Serialize, Deserialize)]
struct CreateTask {
    user_id: i32,
    name: String,
    description: String,
    deadline: String,
}

#[derive(Serialize, Deserialize)]
struct UpdateTask {
    name: String,
    description: String,
    deadline: String,
    status_id: i32,
}

#[derive(Serialize, Deserialize)]
struct UpdateUser {
    role_id: i32,
    login: String,
    password: String,
}

async fn log_in(Json(payload): Json<Data>) -> Result<(StatusCode, Json<DataResponse>), StatusCode> {
    let conn = Connection::open("todo.db").unwrap();

    let result = conn.query_row(
        "SELECT id, role_id, login FROM user WHERE login = ?1 AND password = ?2",
    [&payload.login, &payload.password],
    |row| {
            Ok(DataResponse {
                id: row.get(0)?,
                role_id: row.get(1)?,
                login: row.get(2)?,
            })
        },
    );   
    match result {
        Ok(user) => {
            println!("User '{}' logged in", user.login);
            Ok((StatusCode::OK, Json(user)))
        }
        Err(_) => {
            eprintln!("Login failed for '{}'", payload.login);
            Err(StatusCode::UNAUTHORIZED)
        }
    }
}

async fn sign_up(Json(payload): Json<Data>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();

    match conn.execute(
        "INSERT INTO user (role_id, login, password) VALUES (1, ?1, ?2)", 
        [&payload.login, &payload.password],
    ) {
        Ok(_) => {
            println!("User '{}' created", payload.login);
            StatusCode::CREATED
        }
        Err(err) => {
            eprintln!("Sign up error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}

async fn get_tasks() -> Result<Json<Vec<Task>>, StatusCode> {
    let mut tasks: Vec<Task> = vec![];
    let conn = Connection::open("todo.db").unwrap();

    let mut stmt = conn
    .prepare("SELECT id, user_id, name, description, deadline, status_id FROM task")
    .unwrap();

    let tasks_iter = stmt
    .query_map([], |row| {
        Ok(Task {
            id: row.get(0)?,
            user_id: row.get(1)?,
            name: row.get(2)?,
            description: row.get(3)?,
            deadline: row.get(4)?,
            status_id: row.get(5)?,
        })
    })
    .unwrap();

    for task in tasks_iter {
        tasks.push(task.unwrap());
    }

    println!("Fetched {} tasks", tasks.len());
    Ok(Json(tasks))
}

async fn create_task(Json(payload): Json<CreateTask>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();

    match conn.execute(
        "INSERT INTO task (user_id, name, description, deadline, status_id) VALUES (?1, ?2, ?3, ?4, 1)", 
        params![&payload.user_id, &payload.name, &payload.description, &payload.deadline],
    ) {
        Ok(_) => {
            println!("Task '{}' created", payload.name);
            StatusCode::CREATED
        }
        Err(err) => {
            eprintln!("Create task error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}

async fn update_task(Path(id): Path<i32>, Json(payload): Json<UpdateTask>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();

    match conn.execute(
        "UPDATE task SET name = ?1, description = ?2, deadline = ?3, status_id = ?4 WHERE id = ?5", 
        params![&payload.name, &payload.description, &payload.deadline, &payload.status_id, id],
    ) {
        Ok(_) => {
            println!("Task '{}' updated", id);
            StatusCode::OK
        }
        Err(err) => {
            eprintln!("Update task error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}

async fn delete_task(Path(id): Path<i32>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();
    
    match conn.execute(
        "DELETE FROM task WHERE id = ?1",
        params![id],
    ) {
        Ok(_) => {
            println!("Task '{}' deleted", id);
            StatusCode::OK
        }      
        Err(err) => {
            eprintln!("Delete task error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}

async fn get_users() -> Result<Json<Vec<DataResponse>>, StatusCode> {
    let mut users: Vec<DataResponse> = vec![];
    let conn = Connection::open("todo.db").unwrap();

    let mut stmt = conn
        .prepare("SELECT id, role_id, login FROM user")
        .unwrap();

    let users_iter = stmt
    .query_map([], |row| {
        Ok(DataResponse {
            id: row.get(0)?,
            role_id: row.get(1)?,
            login: row.get(2)?,
        })
    })
    .unwrap();

    for user in users_iter {
        users.push(user.unwrap());
    }

    println!("Fetched {} users", users.len());
    Ok(Json(users))
}

async fn get_user_by_id(Path(id): Path<i32>) -> Result<(StatusCode, Json<DataResponse>), StatusCode> {
    let conn = Connection::open("todo.db").unwrap();

    let result = conn.query_row(
        "SELECT id, role_id, login FROM user WHERE id = ?1", 
        params![id], 
    |row| {
            Ok(DataResponse {
                id: row.get(0)?,
                role_id: row.get(1)?,
                login: row.get(2)?,
            })
        },
    );

    match result {
        Ok(user) => {
            println!("Fetched user '{}'", user.login);
            Ok((StatusCode::OK, Json(user)))
        }
        Err(_) => {
            eprintln!("User with id {} not found", id);
            Err(StatusCode::NOT_FOUND)
        }
    }
}

async fn update_user(Path(id): Path<i32>, Json(payload): Json<UpdateUser>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();

    let result = if payload.password.trim().is_empty() {
        conn.execute(
            "UPDATE user SET role_id = ?1, login = ?2 WHERE id = ?3",
            params![&payload.role_id, &payload.login, id],
        )
    } else {
        conn.execute(
            "UPDATE user SET role_id = ?1, login = ?2, password = ?3 WHERE id = ?4",
            params![&payload.role_id, &payload.login, &payload.password, id],
        )
    };

    match result {
        Ok(_) => {
            println!("User '{}' updated", id);
            StatusCode::OK
        }
        Err(err) => {
            eprintln!("Update user error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}

async fn delete_user(Path(id): Path<i32>) -> StatusCode {
    let conn = Connection::open("todo.db").unwrap();
    
    match conn.execute(
        "DELETE FROM user WHERE id = ?1",
        params![id],
    ) {
        Ok(_) => {
            println!("User '{}' deleted", id);
            StatusCode::OK
        }      
        Err(err) => {
            eprintln!("Delete user error: {:?}", err);
            StatusCode::BAD_REQUEST
        }
    }
}