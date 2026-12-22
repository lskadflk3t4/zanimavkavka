import playwright.sync_api as P
_l=P.BrowserType.launch
P.BrowserType.launch=lambda self,**k:_l(self,executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
