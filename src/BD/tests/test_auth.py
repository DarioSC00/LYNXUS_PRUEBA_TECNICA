def test_login_allows_frontend_origin(client, monkeypatch, capsys):
    from app.api.routes import userRoutes

    monkeypatch.setattr(userRoutes, "verify_password", lambda password, hashed: True)

    response = client.post(
        "/users/login",
        json={"email": "test@example.com", "password": "test-password"},
        headers={"Origin": "http://127.0.0.1:3000"},
    )

    assert response.status_code == 200
    assert response.headers["access-control-allow-origin"] == "http://127.0.0.1:3000"
    assert response.json()["access_token"]
    assert "test-password" not in capsys.readouterr().out
