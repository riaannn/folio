from cmu_graphics import *

input_1 = app.getTextInput("Would you like to encrypt a message, decrypt a message, or brute force decrypt a message?")
accepted_inputs = ['encrypt', 'e', 'd', 'decrypt','brute', 'b']
accepted_keys = []
alphabet_1 = list('abcdefghijklmnopqrstuvwxyz')
alphabet_2 = list('ABCDEFGHIJKLMNOPQRSTUVWXYZ')


def shiftLetter(text, shift):
    for i in range(len(text)):
        if text[i] in alphabet_1:
            character_index = alphabet_1.index(text[i])
            text[i] = alphabet_1[(character_index + int(shift)) % len(alphabet_1)]
        elif text[i] in alphabet_2:
            character_index = alphabet_2.index(text[i])
            text[i] = alphabet_2[(character_index + int(shift)) % len(alphabet_2)]


for i in range(1, 26):
    accepted_keys.append(i)

while input_1 not in accepted_inputs:
    input_1 = app.getTextInput('Please choose either encrypt, decrypt, or brute decrypt [encrypt, e, d, decrypt, brute, b]')

if input_1 == accepted_inputs[0] or input_1 == accepted_inputs[1]:
    encrypt_text = app.getTextInput("Please type out a message to encrypt")
    key = app.getTextInput("Pick a key number 1-25")
    while not key.isdigit() or int(key) not in accepted_keys:
        key = app.getTextInput("Please pick a valid key number 1-25")
    
    text_list = list(encrypt_text)
    shiftLetter(text_list, int(key))
    result = ''.join(text_list)
    print(result)
    Label(result, 200, 200, size=20)

elif input_1 == accepted_inputs[2] or input_1 == accepted_inputs[3]:
    decrypt_text = app.getTextInput("Please type out a message to decrypt")
    key = app.getTextInput("Pick a key number 1-25")
    while not key.isdigit() or int(key) not in accepted_keys:
        key = app.getTextInput("Please pick a valid key number 1-25")
    
    text_list = list(decrypt_text)
    shiftLetter(text_list, -int(key))
    result = ''.join(text_list)
    print(result)
    Label(result, 200, 200, size=20)

elif input_1 == accepted_inputs[4] or input_1 == accepted_inputs[5]:
    brute_text = app.getTextInput("Please type out a message to brute decrypt")

    print("Original: "+ brute_text)
    Label("Original Text:",200,300,bold=False,size=30)
    Label(brute_text,200,350,bold=True,size=30)
    for i in range(1,14):
        text_list = list(brute_text)
        shiftLetter(text_list,-i)
        result = "Key " + str(i) + ": " + ''.join(text_list)
        print(result)
        Label(result, 25,50+(16*i), size = 10,align='left')
    for i in range(14,26):
        text_list = list(brute_text)
        shiftLetter(text_list,-i)
        result = "Key " + str(i) + ": " + ''.join(text_list)
        print(result)
        Label(result, 215,50+(16*(i-13)), size = 10,align='left')

app.run()
