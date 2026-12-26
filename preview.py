from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json,os
os.chdir('dist')
class App(SimpleHTTPRequestHandler):
 def end_headers(self):
  for h in json.load(open('vercel.json'))['headers'][0]['headers']:self.send_header(h['key'],h['value'])
  super().end_headers()
ThreadingHTTPServer(('127.0.0.1',4137),App).serve_forever()
