import pandas as pd

def detect_anomalies(df, method="iqr"):
    numeric_columns = df.select_dtypes(include="number").columns
    anomaly_rows = set()

    for column in numeric_columns:
        if method == "iqr":
            Q1 = df[column].quantile(0.25)
            Q3 = df[column].quantile(0.75)

            IQR = Q3 - Q1

            lower_bound = Q1 - 1.5 * IQR
            upper_bound = Q3 + 1.5 * IQR

            anomalies = df[
                (df[column] < lower_bound) |
                (df[column] > upper_bound)
            ]

        elif method == "zscore":
            mean = df[column].mean()
            std = df[column].std()

            if pd.isna(std) or std == 0:
                continue

            z_scores = (df[column] - mean) / std

            anomalies = df[z_scores.abs() > 3]

        anomaly_rows.update(anomalies.index)

    return sorted(list(anomaly_rows))