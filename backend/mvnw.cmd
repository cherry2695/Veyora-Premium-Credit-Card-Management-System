@echo off
setlocal enabledelayedexpansion

set "BASE_DIR=%~dp0"
set "PROPS=%BASE_DIR%.mvn\wrapper\maven-wrapper.properties"
set "MAVEN_VERSION=3.9.9"
set "DIST_URL=https://repo.maven.apache.org/maven2/org/apache/maven/apache-maven/3.9.9/apache-maven-3.9.9-bin.zip"

if exist "%PROPS%" (
    for /f "tokens=1,* delims==" %%A in ('type "%PROPS%"') do (
        if "%%A"=="distributionUrl" set "DIST_URL=%%B"
    )
)

set "M2_DIST_DIR=%USERPROFILE%\.m2\wrapper\dists\apache-maven-%MAVEN_VERSION%"
set "MVN_BIN=%M2_DIST_DIR%\apache-maven-%MAVEN_VERSION%\bin\mvn.cmd"
set "ZIP_PATH=%M2_DIST_DIR%\apache-maven-%MAVEN_VERSION%-bin.zip"

if not exist "%MVN_BIN%" (
    if not exist "%M2_DIST_DIR%" mkdir "%M2_DIST_DIR%"
    echo Downloading Apache Maven %MAVEN_VERSION%...
    powershell -NoProfile -Command "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri '%DIST_URL%' -OutFile '%ZIP_PATH%' -UseBasicParsing; Expand-Archive -Path '%ZIP_PATH%' -DestinationPath '%M2_DIST_DIR%' -Force; Remove-Item '%ZIP_PATH%' -Force"
    if errorlevel 1 (
        echo Failed to download Apache Maven.
        exit /b 1
    )
)

call "%MVN_BIN%" %*
exit /b %ERRORLEVEL%
