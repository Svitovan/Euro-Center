from PIL import Image

im48 = Image.open('public/favicon-48x48.png')
im48.save('public/favicon.ico', format='ICO', sizes=[(16, 16), (32, 32), (48, 48)])
print('Successfully wrote public/favicon.ico')
