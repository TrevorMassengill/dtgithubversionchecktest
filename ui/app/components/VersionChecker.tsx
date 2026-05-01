import React, { useState, useEffect } from "react";
import { Paragraph } from "@dynatrace/strato-components/typography";
import { MessageContainer } from '@dynatrace/strato-components/content';

// 1. Import your local config directly into the component
// (Adjust the relative path based on where VersionChecker is located in your project)
import appConfig from "../../../app.config.json";

interface VersionCheckerProps {
  githubConfigUrl: string;
}

export const VersionChecker = ({ githubConfigUrl }: VersionCheckerProps) => {
  // 2. Extract the local version automatically
  const currentVersion = appConfig.app.version;

  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [isChecking, setIsChecking] = useState(true);
  const [hasConnectionError, setHasConnectionError] = useState(false);

  useEffect(() => {
    const checkVersion = async () => {
      try {
        const response = await fetch(githubConfigUrl, {
          cache: "no-store", 
        });
        
        if (!response.ok) {
          throw new Error("Failed to fetch version file");
        }

        const data = await response.json();
        
        // 3. Extract the version from the remote app.config.json payload
        if (data && data.app && data.app.version) {
          setLatestVersion(data.app.version);
        } else {
          throw new Error("Version property not found in remote JSON");
        }

      } catch (error) {
        console.error("Error checking app version:", error);
        setHasConnectionError(true);
      } finally {
        setIsChecking(false);
      }
    };

    checkVersion();
  }, [githubConfigUrl]);

  if (isChecking) {
    return null; 
  }

  if (hasConnectionError) {
    return (
      <MessageContainer variant="critical">
        <MessageContainer.Prefix />
        <MessageContainer.Description>
          Github URLs have not been added to outbound connection rules.
        </MessageContainer.Description>
      </MessageContainer>
    );
  }

  const isUpdateAvailable = latestVersion && latestVersion !== currentVersion;

  if (isUpdateAvailable) {
    return (
      <MessageContainer variant="warning">
        <MessageContainer.Prefix />
        <MessageContainer.Description>
          A new version of the app is available.
        </MessageContainer.Description>
      </MessageContainer>
    );
  }

  if (latestVersion) {
    return (
      <Paragraph>
        You are on the latest version ({currentVersion}).
      </Paragraph>
    );
  }

  return null; 
};