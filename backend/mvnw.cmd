@echo off
setlocal

set "BACKEND_DIR=%~dp0"
set "MAVEN_HOME=%BACKEND_DIR%.mvn-cache\apache-maven-3.9.9"
set "MVN_CMD=%MAVEN_HOME%\bin\mvn.cmd"

if "%JAVA_HOME%"=="" (
  echo Error: JAVA_HOME is not set. Set it to your JDK directory, e.g. set "JAVA_HOME=C:\Program Files\Java\jdk-17"
  exit /B 1
)
if not exist "%JAVA_HOME%\bin\java.exe" (
  echo Error: JAVA_HOME is set to an invalid directory.
  exit /B 1
)

if not exist "%MVN_CMD%" (
  echo Maven not found. Downloading via wrapper ...
  powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0.mvn\wrapper\download-maven.ps1"
  if errorlevel 1 (
    echo Download failed.
    exit /B 1
  )
)

if not exist "%MVN_CMD%" (
  echo Error: Maven still missing. Check backend\.mvn-cache and run .mvn\wrapper\download-maven.ps1 manually.
  exit /B 1
)

"%MVN_CMD%" -f "%~dp0pom.xml" %*

@endlocal
exit /B %ERRORLEVEL%
