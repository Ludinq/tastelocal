from locust import HttpUser, TaskSet, task, between

class UserTasks(TaskSet):
    @task(3)
    def list_vendors(self):
        self.client.get("/api/allvendors/")

    @task(1)
    def view_vendor(self):
        self.client.get("/api/vendor/6/")    


class WebsiteUser(HttpUser):
    tasks = [UserTasks]
    wait_time = between(5, 15)
    host = "http://127.0.0.1:8000"
