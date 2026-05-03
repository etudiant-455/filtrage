from rest_framework.views import APIView
from rest_framework.response import Response
from .utils import get_mikrotik_connection

# Ajoute cette classe si elle manque !
class TestConnection(APIView):
    def get(self, request):
        try:
            connection = get_mikrotik_connection()
            api = connection.get_api()
            interfaces = api.get_resource('/interface').get()
            connection.disconnect()
            return Response({"status": "Connecté", "data": interfaces})
        except Exception as e:
            return Response({"error": str(e)}, status=500)

# Garde tes autres classes ListClients et BlockAction (ou BlockIP) en dessous...

class ListClients(APIView):
    def get(self, request):
        try:
            connection = get_mikrotik_connection()
            api = connection.get_api()
            
            leases = api.get_resource('/ip/dhcp-server/lease').get()
            firewall_rules = api.get_resource('/ip/firewall/filter').get()
            
            # On identifie séparément les IPs et les MACs bloquées via nos commentaires spécifiques
            blocked_ips = [r.get('src-address') for r in firewall_rules if 'Bloqué IP' in r.get('comment', '')]
            blocked_macs = [r.get('src-mac-address') for r in firewall_rules if 'Bloqué MAC' in r.get('comment', '')]

            for client in leases:
                client['is_blocked_ip'] = client['address'] in blocked_ips
                client['is_blocked_mac'] = client['mac-address'] in blocked_macs
            
            connection.disconnect()
            return Response(leases)
        except Exception as e:
            return Response({"error": str(e)}, status=500)

class BlockAction(APIView):
    def post(self, request):
        target = request.data.get('target') # L'adresse IP ou MAC
        action = request.data.get('action') # 'block' ou 'unblock'
        mode = request.data.get('mode')     # 'ip' ou 'mac'
        ip_ref = request.data.get('ip_ref') # IP de référence pour couper la connexion
        
        try:
            connection = get_mikrotik_connection()
            api = connection.get_api()
            firewall = api.get_resource('/ip/firewall/filter')
            comment_str = f"Bloqué {mode.upper()} par Django"
            
            if action == 'block':
                params = {'chain': 'forward', 'action': 'drop', 'comment': comment_str}
                if mode == 'ip':
                    params['src_address'] = target
                else:
                    params['src_mac_address'] = target
                
                firewall.add(**params)
                
                # TEMPS RÉEL : On tue les connexions actives
                conn_res = api.get_resource('/ip/firewall/connection')
                active_conns = conn_res.get(src_address=ip_ref)
                for c in active_conns:
                    conn_res.remove(id=c['id'])
            else:
                # Déblocage
                search = {'comment': comment_str}
                if mode == 'ip': search['src_address'] = target
                else: search['src_mac_address'] = target
                
                rules = firewall.get(**search)
                for r in rules:
                    firewall.remove(id=r['id'])
                
            connection.disconnect()
            return Response({"message": "Action réussie"})
        except Exception as e:
            return Response({"error": str(e)}, status=500)