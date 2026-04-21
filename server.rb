require 'tcpserver'
require 'socket'

MIME = {
  '.html' => 'text/html',
  '.css'  => 'text/css',
  '.js'   => 'application/javascript',
  '.png'  => 'image/png',
  '.jpg'  => 'image/jpeg',
  '.svg'  => 'image/svg+xml',
  '.ico'  => 'image/x-icon',
  '.webp' => 'image/webp',
}

ROOT = File.expand_path(File.dirname(__FILE__))
PORT = 3000

server = TCPServer.new('0.0.0.0', PORT)
puts "MCC Website server running at http://localhost:#{PORT}"
$stdout.flush

loop do
  client = server.accept
  request = client.gets
  next unless request

  path = request.split(' ')[1] || '/'
  path = '/index.html' if path == '/'
  path = path.split('?').first

  file_path = File.join(ROOT, path)
  file_path = File.join(ROOT, 'index.html') unless File.exist?(file_path)

  ext  = File.extname(file_path)
  mime = MIME[ext] || 'text/plain'

  if File.exist?(file_path) && File.file?(file_path)
    body = File.read(file_path)
    client.print "HTTP/1.1 200 OK\r\nContent-Type: #{mime}\r\nContent-Length: #{body.bytesize}\r\nConnection: close\r\n\r\n"
    client.print body
  else
    client.print "HTTP/1.1 404 Not Found\r\nContent-Type: text/plain\r\nConnection: close\r\n\r\n404 Not Found"
  end
  client.close
rescue => e
  client&.close
end
