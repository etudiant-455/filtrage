import routeros_api

def get_mikrotik_connection():
    connection = routeros_api.RouterOsApiPool(
        '192.168.122.193', 
        username='admin', 
        password='avotra',
        plaintext_login=True
    )
    return connection


