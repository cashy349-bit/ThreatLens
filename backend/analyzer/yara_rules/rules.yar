rule Suspicious_PowerShell_Encoded {
    meta:
        description = "Base64-encoded PowerShell execution"
        severity = "medium"
    strings:
        $a = "powershell" nocase
        $b = "-enc" nocase
        $c = "-encodedcommand" nocase
        $d = "FromBase64String" nocase
    condition:
        all of ($a, $d) or any of ($b, $c)
}

rule Suspicious_Mimikatz_Strings {
    meta:
        description = "Mimikatz credential-dump indicators"
        severity = "high"
    strings:
        $a = "mimikatz" nocase
        $b = "sekurlsa::logonpasswords" nocase
        $c = "lsadump::sam" nocase
    condition:
        any of them
}

rule Suspicious_Credential_Harvest {
    meta:
        description = "Common credential-harvesting string patterns"
        severity = "medium"
    strings:
        $a = "password" nocase
        $b = "login" nocase
        $c = "credentials" nocase
        $d = "api_key" nocase
        $e = "secret" nocase
    condition:
        2 of them
}

rule Suspicious_Network_Download {
    meta:
        description = "URL download and execute pattern"
        severity = "medium"
    strings:
        $a = "DownloadString" nocase
        $b = "DownloadFile" nocase
        $c = "Invoke-WebRequest" nocase
        $d = "http://" nocase
        $e = "https://" nocase
    condition:
        any of ($a, $b, $c) and any of ($d, $e)
}

rule Suspicious_Dropper_Pattern {
    meta:
        description = "File-write + execute dropper indicators"
        severity = "high"
    strings:
        $a = "CreateProcess" nocase
        $b = "ShellExecute" nocase
        $c = "WinExec" nocase
        $d = "writefile" nocase
        $e = "temp\\" nocase
    condition:
        2 of them
}

rule Suspicious_AntiAnalysis {
    meta:
        description = "Anti-VM / anti-debug detection strings"
        severity = "medium"
    strings:
        $a = "VBoxService" nocase
        $b = "vmtoolsd" nocase
        $c = "IsDebuggerPresent" nocase
        $d = "CheckRemoteDebuggerPresent" nocase
    condition:
        any of them
}
