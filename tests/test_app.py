import app as app_module


def test_index_loads():
    client = app_module.app.test_client()
    response = client.get("/")
    assert response.status_code == 200
    assert b"YouTube" in response.data


def test_generate_rejects_invalid_url():
    client = app_module.app.test_client()
    response = client.post("/generate", data={"youtube_url": "not a url"})
    assert response.status_code == 200
    assert b"Could not extract a video ID" in response.data
