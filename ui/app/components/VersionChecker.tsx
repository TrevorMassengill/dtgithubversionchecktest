import React, { useState, useEffect } from "react";
import { Paragraph, Strong } from "@dynatrace/strato-components/typography";
import { MessageContainer } from '@dynatrace/strato-components/content';
import { effectivePermissionsClient } from '@dynatrace-sdk/client-platform-management-service';
import { ExternalLink } from '@dynatrace/strato-components/typography';

// Make sure to import useAppFunction from the correct DT package
import { useAppFunction } from '@dynatrace-sdk/react-hooks';

import appConfig from "../../../app.config.json";

interface VersionCheckerProps {
    repoPath: string;
}

export const VersionChecker = ({ repoPath }: VersionCheckerProps) => {
    const [permissions, setPermissions] = useState<any>(null);

    useEffect(() => {
        const fetchPermissions = async () => {
            try {
                const result = await effectivePermissionsClient.resolveEffectivePermissions({
                    body: {
                        permissions: [
                            {
                                permission: 'app-engine:apps:install'
                            }
                        ],
                    },
                });
                
                setPermissions(result); 
            } catch (error) {
                console.error("Error fetching permissions:", error);
            }
        };

        fetchPermissions();
    }, []); 

    const currentVersion = appConfig.app.version;

    const { data: latestVersion, isLoading, error } = useAppFunction<string>({
        name: 'githubversioncheck',
        data: repoPath + "/main/app.config.json", // Construct the path to the version.json file in the repo
        responseType: 'text',
    });

    if (isLoading) {
        return null; 
    }

    if (error) {
        return (
            <MessageContainer variant="critical">
                <MessageContainer.Prefix />                
                <MessageContainer.Title>Failed to check for app updates:</MessageContainer.Title>
                <MessageContainer.Description>Ensure <Strong>raw.githubusercontent.com</Strong> is added to your External requests in Settings.</MessageContainer.Description>
            </MessageContainer>
        );
    }

    const isUpdateAvailable = latestVersion && latestVersion !== currentVersion;

    if (isUpdateAvailable) {
        // Safely check the permissions object. 
        // Depending on the exact SDK version, the array might be at the root or under a 'permissions' property.
        // We also check for both the boolean true and the string "true" to be safe.
        const permissionsArray = permissions?.permissions || permissions;
        console.log("Effective permissions:", permissionsArray);
        const hasInstallPermission = permissionsArray?.[0]?.granted === true || permissionsArray?.[0]?.granted === "true";

        if (hasInstallPermission) {
            return (
                <MessageContainer variant="warning">
                    <MessageContainer.Prefix />
                    <MessageContainer.Title>A new version of the app is available.</MessageContainer.Title>
                    <MessageContainer.Description>
                        <ExternalLink href={`https://github.com/${repoPath}`}>
                            GitHub Repository
                        </ExternalLink>
                    </MessageContainer.Description>
                </MessageContainer>
            );
        } else {
            return (
                <MessageContainer variant="warning">
                    <MessageContainer.Prefix />
                    <MessageContainer.Title>A new version of the app is available, but you do not have the correct permission to update it.</MessageContainer.Title>
                    <MessageContainer.Description>
                        Please contact an administrator to update or request the <Strong>app-engine:apps:install</Strong> permission.
                    </MessageContainer.Description>
                </MessageContainer>
            );
        }
    }

    if (latestVersion) {
        return null; 
    }

    return null;
};